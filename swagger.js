/**
 * OpenAPI 3.0 specification for the Event Platform API.
 */

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Event Platform API',
    version: '1.0.0',
    description:
      'RESTful API for managing events and attendee registrations. Built with Node.js, Express, and MongoDB.',
    contact: {
      name: 'Event Platform Team',
    },
  },
  servers: [
    {
      url: 'http://localhost:{port}',
      description: 'Local development server',
      variables: {
        port: { default: '5000' },
      },
    },
  ],

  // ── Tags ─────────────────────────────────────────────────────────────
  tags: [
    { name: 'Events', description: 'CRUD operations for events' },
    { name: 'Registrations', description: 'Attendee registration management' },
    { name: 'Dashboard', description: 'Platform-wide statistics' },
    { name: 'Health', description: 'Server health check' },
  ],

  // ── Paths ────────────────────────────────────────────────────────────
  paths: {
    // ── Events ───────────────────────────────────────────────────────
    '/api/events': {
      get: {
        tags: ['Events'],
        summary: 'List all events',
        description:
          'Retrieve a list of all events, optionally filtered by category, title search, or date range.',
        parameters: [
          {
            name: 'category',
            in: 'query',
            schema: { type: 'string' },
            description: 'Filter by event category (e.g. conference, workshop)',
            example: 'workshop',
          },
          {
            name: 'search',
            in: 'query',
            schema: { type: 'string' },
            description: 'Case-insensitive search by event title',
            example: 'React',
          },
          {
            name: 'startDate',
            in: 'query',
            schema: { type: 'string', format: 'date' },
            description: 'Filter events on or after this date',
            example: '2026-09-01',
          },
          {
            name: 'endDate',
            in: 'query',
            schema: { type: 'string', format: 'date' },
            description: 'Filter events on or before this date',
            example: '2026-12-31',
          },
        ],
        responses: {
          200: {
            description: 'List of events',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Event' },
                    },
                  },
                },
              },
            },
          },
          500: { $ref: '#/components/responses/ServerError' },
        },
      },
      post: {
        tags: ['Events'],
        summary: 'Create a new event',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EventInput' },
            },
          },
        },
        responses: {
          201: {
            description: 'Event created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Event' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/ValidationError' },
          500: { $ref: '#/components/responses/ServerError' },
        },
      },
    },

    '/api/events/{id}': {
      get: {
        tags: ['Events'],
        summary: 'Get a single event',
        description:
          'Retrieve an event by its ID, including the current registrations count.',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        responses: {
          200: {
            description: 'Event details with registrations count',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      allOf: [
                        { $ref: '#/components/schemas/Event' },
                        {
                          type: 'object',
                          properties: {
                            registrationsCount: {
                              type: 'integer',
                              example: 12,
                            },
                          },
                        },
                      ],
                    },
                  },
                },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          500: { $ref: '#/components/responses/ServerError' },
        },
      },
      put: {
        tags: ['Events'],
        summary: 'Update an event',
        description: 'Update one or more fields of an existing event.',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EventInput' },
            },
          },
        },
        responses: {
          200: {
            description: 'Event updated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Event' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/ValidationError' },
          404: { $ref: '#/components/responses/NotFound' },
          500: { $ref: '#/components/responses/ServerError' },
        },
      },
      delete: {
        tags: ['Events'],
        summary: 'Delete an event',
        description:
          'Delete an event and cascade-delete all its registrations.',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        responses: {
          200: {
            description: 'Event deleted successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Event' },
                  },
                },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          500: { $ref: '#/components/responses/ServerError' },
        },
      },
    },

    // ── Registrations ────────────────────────────────────────────────
    '/api/events/{id}/register': {
      post: {
        tags: ['Registrations'],
        summary: 'Register an attendee',
        description:
          'Register a new attendee for an event. Returns 409 if the email is already registered, 400 if the event is at full capacity.',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegistrationInput' },
            },
          },
        },
        responses: {
          201: {
            description: 'Registration created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Registration' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/ValidationError' },
          404: { $ref: '#/components/responses/NotFound' },
          409: {
            description: 'Duplicate registration',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: {
                  success: false,
                  message:
                    'This email is already registered for this event',
                },
              },
            },
          },
          500: { $ref: '#/components/responses/ServerError' },
        },
      },
    },

    '/api/events/{id}/attendees': {
      get: {
        tags: ['Registrations'],
        summary: 'List attendees for an event',
        description:
          'Retrieve all registrations for a specific event, sorted by most recent first.',
        parameters: [{ $ref: '#/components/parameters/EventId' }],
        responses: {
          200: {
            description: 'List of attendee registrations',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Registration' },
                    },
                  },
                },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          500: { $ref: '#/components/responses/ServerError' },
        },
      },
    },

    '/api/events/{id}/registrations/{registrationId}': {
      delete: {
        tags: ['Registrations'],
        summary: 'Cancel a registration',
        description: 'Delete a specific registration from an event.',
        parameters: [
          { $ref: '#/components/parameters/EventId' },
          {
            name: 'registrationId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'MongoDB ObjectId of the registration',
            example: '60d5f484f1a2c8b1f8e4e1a2',
          },
        ],
        responses: {
          200: {
            description: 'Registration cancelled successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Registration' },
                  },
                },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          500: { $ref: '#/components/responses/ServerError' },
        },
      },
    },

    // ── Dashboard ────────────────────────────────────────────────────
    '/api/dashboard': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get platform-wide statistics',
        description:
          'Returns aggregated stats: total events, total capacity, total registrations, upcoming events count, and a per-category breakdown.',
        responses: {
          200: {
            description: 'Dashboard statistics',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/DashboardStats' },
                  },
                },
              },
            },
          },
          500: { $ref: '#/components/responses/ServerError' },
        },
      },
    },

    // ── Health ────────────────────────────────────────────────────────
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        description: 'Returns { success: true } if the server is running.',
        responses: {
          200: {
            description: 'Server is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  // ── Components ───────────────────────────────────────────────────────
  components: {
    schemas: {
      // ── Event ──────────────────────────────────────────────────────
      Event: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '60d5f484f1a2c8b1f8e4e1a1' },
          title: { type: 'string', example: 'Tech Innovators Conference 2026' },
          category: { type: 'string', example: 'conference' },
          location: {
            type: 'string',
            example: 'Cairo International Convention Center',
          },
          date: {
            type: 'string',
            format: 'date-time',
            example: '2026-09-15T09:00:00.000Z',
          },
          capacity: { type: 'integer', example: 500 },
          description: {
            type: 'string',
            example: 'A two-day conference exploring the latest trends in AI.',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            example: '2026-08-15T00:00:00.000Z',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            example: '2026-08-15T00:00:00.000Z',
          },
        },
      },

      EventInput: {
        type: 'object',
        required: ['title', 'category', 'location', 'date', 'capacity'],
        properties: {
          title: { type: 'string', example: 'Node.js Deep Dive Workshop' },
          category: { type: 'string', example: 'workshop' },
          location: {
            type: 'string',
            example: 'Nile University, Sheikh Zayed',
          },
          date: {
            type: 'string',
            format: 'date-time',
            example: '2026-09-05T10:00:00.000Z',
          },
          capacity: { type: 'integer', minimum: 1, example: 35 },
          description: {
            type: 'string',
            example: 'Advanced workshop on Node.js internals.',
          },
        },
      },

      // ── Registration ───────────────────────────────────────────────
      Registration: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '60d5f484f1a2c8b1f8e4e1a2' },
          eventId: { type: 'string', example: '60d5f484f1a2c8b1f8e4e1a1' },
          name: { type: 'string', example: 'Ahmed Hassan' },
          email: {
            type: 'string',
            format: 'email',
            example: 'ahmed.hassan@email.com',
          },
          registeredAt: {
            type: 'string',
            format: 'date-time',
            example: '2026-08-15T00:00:00.000Z',
          },
        },
      },

      RegistrationInput: {
        type: 'object',
        required: ['name', 'email'],
        properties: {
          name: { type: 'string', example: 'Sara Mahmoud' },
          email: {
            type: 'string',
            format: 'email',
            example: 'sara.mahmoud@email.com',
          },
        },
      },

      // ── Dashboard ──────────────────────────────────────────────────
      DashboardStats: {
        type: 'object',
        properties: {
          totalEvents: { type: 'integer', example: 10 },
          totalCapacity: { type: 'integer', example: 3185 },
          totalRegistrations: { type: 'integer', example: 37 },
          upcomingEvents: { type: 'integer', example: 8 },
          categoryBreakdown: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                _id: { type: 'string', example: 'conference' },
                eventCount: { type: 'integer', example: 2 },
                totalRegistrations: { type: 'integer', example: 10 },
              },
            },
          },
        },
      },

      // ── Error ──────────────────────────────────────────────────────
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Something went wrong' },
        },
      },
    },

    parameters: {
      EventId: {
        name: 'id',
        in: 'path',
        required: true,
        schema: { type: 'string' },
        description: 'MongoDB ObjectId of the event',
        example: '60d5f484f1a2c8b1f8e4e1a1',
      },
    },

    responses: {
      NotFound: {
        description: 'Resource not found',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { success: false, message: 'Event not found' },
          },
        },
      },
      ValidationError: {
        description: 'Validation error',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              success: false,
              message: 'Event title is required, Event capacity is required',
            },
          },
        },
      },
      ServerError: {
        description: 'Internal server error',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { success: false, message: 'Internal Server Error' },
          },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
